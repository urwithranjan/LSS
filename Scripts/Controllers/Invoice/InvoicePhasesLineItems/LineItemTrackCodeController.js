lssMvcApp.controllerProvider.register("LineItemTrackCodeCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Track Code");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmTrackCode) != 'undefined')
            confirmLeavePage(event, $scope.frmTrackCode.$dirty, commonLssService.getTarget())
    });

    $scope.Labels = commonLssService.getCurrentLabels();
    var envId = localStorageService.get("userProfileData").EnvId;
    var employeeId = localStorageService.get("userProfileData").EmployeeId;
    var params = commonLssService.getPopupParameters();
    if (params != undefined) {
        var invoiceId = params.InvoiceId;
        var matterId = params.MatterId;
        $scope.existingTrackCode = params.trkcode;
    }

    $scope.mainGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Track Code Grid Export', 'trackcodegrid'));

    $scope.mainGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getTrackCodeAPI,
                    data: {
                        envId: envId,
                        invoiceIds: invoiceId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        $scope.NewTrackCodeInfo = localStorageService.get("NewTrackCodeInfo");
                        $.each(result, function (index, item) {
                            item.ExistsIndicator = "N";
                            if ($scope.NewTrackCodeInfo != null) {
                                $.grep($scope.NewTrackCodeInfo, function (obj) {
                                    if (obj.TRACK_CD === item.TrackCd) {
                                        item.ExistsIndicator = "Y";
                                    }
                                });
                            }
                            $.grep($scope.existingTrackCode, function (obj) {
                                if (obj.TrackCd === item.TrackCd) {
                                    obj.Phase = $scope.PhaseCode;
                                    item.ExistsIndicator = "Y";
                                }
                            });
                        });
                        $scope.trackcodeDatasource = result;
                        localStorageService.add("TrackDetailPrint", $scope.trackcodeDatasource);
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        },
        pageSize: $scope.mainGridOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        change: function (e) {
            $('tr').find('[type=checkbox]').prop('checked', false);
            $('tr.k-state-selected').find('[type=checkbox]').prop('checked', true);
        },
        schema: {
            model: {
                id: "TrackId",
                fields: {
                    TrackId: { editable: false, nullable: false },
                    TrackCd: { editable: false, nullable: false },
                    TrackCdDesc: { editable: false, nullable: false },
                }
            }
        }
    });

    $scope.mainGridOptions.autobind = true;
    $scope.mainGridOptions.scrollable = true;
    $scope.mainGridOptions.sortable = true;
    $scope.mainGridOptions.selectable = true;

    $scope.mainGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Track Code Grid Export', 'trackcodegrid');
        var Editid = localStorageService.get("EditedTrackId");
        localStorageService.add("EditedTrackId", '');


        var grid = this;
        var sel = $("input:checked", grid.tbody).closest("tr");
        var items = [];
        sel.find('a').attr('onclick', '')
        sel.addClass("k-state-disabled");

        $.each(grid.tbody.find('tr'), function () {
            var model = grid.dataItem(this);
            if (model.TrackId == Editid) {//some condition
                $('[data-uid=' + model.uid + ']').addClass('k-state-selected').find('[type=checkbox]').prop('checked', 'checked').focus();
                $('.k-grid-content').animate({
                    scrollTop: (grid.select().offset().top + 300)
                });
            }
        });

        $(".checkbox").bind("change", function (e) {
            $(e.target).closest("tr").toggleClass("k-state-selected");
            var checked = this.checked,
            row = $(this).closest("tr")
            if (checked) {
                //-select the row
                row.addClass("k-state-selected");
            } else {
                //-remove selection
                row.removeClass("k-state-selected");
            }
        });
    }

    $scope.mainGridOptions.columns = [
            {
                template: '<input type="checkbox" class="checkbox" #=ExistsIndicator == "Y" ? checked="checked" :""#  #=ExistsIndicator == "Y" ? disabled="disabled" : "" #/>', width: "5%"
            },
            {
                field: "TrackCd", title: $scope.Labels.LineItemTrackCdCode, width: "11%"
            },
            {
                field: "TrackCdDesc", title: $scope.Labels.LineItemTrackCdDesc, width: "35%", template: kendo.template($('#trackCodeItemTemplate').html())
            }
    ];

    $scope.New = function () {
        localStorageService.add("NewOrClose", 'New');
        $("#dialogTrackNote").data("kendoWindow").close();
    }

    $scope.Savetrackcode = function () {
        var grid = $("#trackcodegrid").data("kendoGrid");
        var sel = $("input:checked", grid.tbody).closest("tr");
        var items = [];
        $.each(sel, function (idx, row) {
            var item = grid.dataItem(row);
            items.push(item);
        });
        var selectedTrackCodes = items;
        FillTrackCodeInfo(selectedTrackCodes);
        localStorageService.add("ApplyOrClose", 'Apply');
        $("#dialogTrackNote").data("kendoWindow").close();

    }

    function FillTrackCodeInfo(selectedTrackCodes) {
        var oldlstCodes = [];
        var lstCodesSelected = [];
        var CodeData = [];
        $.each($scope.existingTrackCode, function (index, item) {
            oldlstCodes.push(item.TrackCd);
        });
        $.each(selectedTrackCodes, function (index, item) {
            lstCodesSelected.push(item.TrackCd);
        });
        var deletedCodes = $(oldlstCodes).not(lstCodesSelected).get();
        var insertedCodes = $(lstCodesSelected).not(oldlstCodes).get();

        $.each(insertedCodes, function (index, item) {
            $.grep(selectedTrackCodes, function (obj) {
                if (obj.TrackCd === item) {
                    CodeData.push({
                        action: "I", code: obj.TrackCd, trackcodes_Id: "0"
                    });
                }
            });
        });

        $.each(deletedCodes, function (index, item) {
            $.grep($scope.existingTrackCode, function (obj) {
                if (obj.TrackCd === item) {
                    CodeData.push({
                        action: "D", code: obj.TrackCd, trackcodes_Id: "0"
                    });
                }
            });
        });

        $scope.TrackCodes = CodeData;
        localStorageService.add("CodeData", $scope.TrackCodes);
    }

    $scope.Print = function () {
        var PrintableData = localStorageService.get("TrackDetailPrint");
        if (PrintableData !== null) {
            PrintTrackCode(PrintableData)
        }

    }

    function PrintTrackCode(data) {
        var printWindow = window.open('', '', 'menubar=0,location=0,status=1,scrollbars=1,left=250,height=500,width=700');
        printWindow.document.write('<html><head><title></title>');
        printWindow.document.write('</head><body >');
        TrackCodeDetail(data, printWindow);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    }

    function TrackCodeDetail(data, printWindow) {
        var body = printWindow.document.body,
        tbl = printWindow.document.createElement('table');
        tbl.style.width = '100%';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '16');
        td.appendChild(printWindow.document.createTextNode('Track Codes'));

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');


        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '2');
        td.appendChild(printWindow.document.createTextNode('Code'));
        td.style.textAlign = 'left';

        td = tr.insertCell();
        td.setAttribute('colspan', '12');
        td.appendChild(printWindow.document.createTextNode('Description'));
        td.style.textAlign = 'left';

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("HR"));
        td.setAttribute('colspan', '16');

        for (var i = 0; i < data.length; i++) {
            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:16px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')


            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(data[i].TrackCd));
            td.setAttribute('colspan', '12');

            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(data[i].TrackCdDesc));
            td.setAttribute('colspan', '12');

            tr = tbl.insertRow();
            td = tr.insertCell();
            td.appendChild(printWindow.document.createElement("HR"));
            td.setAttribute('colspan', '16');
            body.appendChild(tbl);
        }
        return tbl.outerHTML;
    }

}]);