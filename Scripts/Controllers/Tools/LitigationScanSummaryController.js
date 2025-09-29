var profileData = localStorageService.get("userProfileData");
lssMvcApp.controllerProvider.register("LitigationScanSummaryCtrl", ['$scope', '$http', 'commonLssService', function ($scope, $http, commonLssService) {

    updateTokens();


    $scope.$on("fieldSettingsLoaded", function (e, labels) {

        var _envid = profileData.EnvId;
        var _empid = profileData.EmployeeId;

        commonLssService.setTitle("Legal Insights Summary");

        $scope.Labels = commonLssService.getCurrentLabels();

        $("#LitigationScanSummaryGrid").hide();

        $scope.fromDateOptions = {
            change: function () {
                $scope.fromDateChange('date');
            }
        };
        $scope.todateOptions = {
            change: function () {
                $scope.toDateChange('date');
            }
        };
        $scope.fromDateChange = function (id) {
            var from = $('#' + id + 'From').data('kendoDatePicker');
            var to = $('#' + id + 'To').data('kendoDatePicker');
            var fromDate = from.value();
            var toDate = to.value();

            if (fromDate) {
                fromDate = new Date(fromDate);
                fromDate.setDate(fromDate.getDate());
                to.min(fromDate);
            } else if (toDate) {
                from.max(new Date(toDate));
            } else {
                toDate = new Date();
                from.max(toDate);
                to.min(toDate);
            }
        };
        $scope.toDateChange = function (id) {
            var from = $('#' + id + 'From').data('kendoDatePicker');
            var to = $('#' + id + 'To').data('kendoDatePicker');
            var fromDate = from.value();
            var toDate = to.value();

            if (toDate) {
                toDate = new Date(toDate);
                toDate.setDate(toDate.getDate());
                from.max(toDate);
            } else if (fromDate) {
                to.min(new Date(fromDate));
            } else {
                toDate = new Date();
                from.max(toDate);
                to.min(toDate);
            }
        };

        //Start ---- case type multiselect
        $scope.endpointList = [];
        $('#endpointHeader').prop("checked", false);
        $('#endpointitems_listbox').find("li").each(function () {
            if ($(this).find("input").is(":checked") == true)
                $(this).find("input").trigger("click");
        });
        var endpointDataSource = new kendo.data.DataSource({
            data: $scope.endpointList
        });

        var endpointMultiSelect = $("#endpointitems").kendoMultiSelect({
            autoBind: false,
            dataTextField: "Description",
            dataValueField: "APIKey",
            dataSource: endpointDataSource,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.Description#",
            headerTemplate: "<div><input type='checkbox' id='endpointHeader'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);



            }
        }).data("kendoMultiSelect");

        $('#endpointHeader').click(function () {
            if ($(this).is(':checked')) {
                $('#endpointitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#endpointitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#endpointContainerDiv').keydown(function (e) {
            $("#endpointHeader").attr("checked", false);
        });

        $.ajax({
            url: GetPremonitionEndpointsAPI,
            dataType: "json",
            data: {
                iEnvId: _envid
            },
            success: function (result) {
                if (result !== null) {

                    $scope.endpointList = parseJSONVal(result);
                    endpointMultiSelect.setDataSource($scope.endpointList);
                }
                else
                    options.error(null);
            },
            error: function (result) {
                options.error(result);
            }
        });
        //End ---- case type multiselect

        var checkInputs = function (elements) {
            elements.each(function () {
                var element = $(this);
                var input = element.children("input");

                input.prop("checked", element.hasClass("k-state-selected"));
            });
        };


        function parseJSONVal(objList) {
            if (objList !== null) {
                var jsonStr = objList;
                return jsonStr;
            }
            else {
                return [];
            }
        }

        $scope.LitigationScanSummaryGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS LitigationScan Summary Grid Export', 'LitigationScanSummaryGrid'));
        $scope.gridData = {
            PageNumber: 1,
            TotalRecordToFetch: $scope.LitigationScanSummaryGridOptions.pageable.pageSize
        };

        function BindLitigationScanSummaryDataSource() {
            $scope.LitigationScanSummaryDataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        endpointMultiSelect.dataSource.filter({});
                        var selectedEndpoints = [];
                        selectedEndpoints = endpointMultiSelect.value();

                        var selectedEndpointsArrayLength = selectedEndpoints.length;
                        $scope.selectedEndpoints = '';
                        $.each(selectedEndpoints, function (index, value) {
                            if (index == (selectedEndpointsArrayLength - 1)) {
                                $scope.selectedEndpoints += value;
                            }
                            else {
                                $scope.selectedEndpoints += value + ",";
                            }

                        });
                        if ($scope.selectedEndpoints == '')
                            $scope.selectedEndpoints = null;
                        var matterId = $scope.MatterId === undefined ? 0 : $scope.MatterId;
                        var dateFrom = null, dateTo = null;
                        if ($('#dateFrom')[0].value != '') {
                            dateFrom = kendo.toString($('#dateFrom')[0].value, "MM/dd/yyyy");
                        }
                        if ($('#dateTo')[0].value != '') {
                            dateTo = kendo.toString($('#dateTo')[0].value, "MM/dd/yyyy");
                        }

                        $scope.premonitionParamVM = {
                            iEnvId: _envid,
                            matterId: matterId,
                            dateFrom: dateFrom,
                            dateTo: dateTo,
                            APIKey: ($scope.selectedEndpoints === undefined ? null : $scope.selectedEndpoints)
                        };

                        $.ajax({
                            url: GetLitigationScanSummaryAPI,
                            data: $scope.premonitionParamVM,
                            method: "POST",
                            success: function (result) {
                                options.success(result);
                                kendo.ui.progress($("#LitigationScanSummaryGrid"), false);
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                pageSize: $scope.LitigationScanSummaryGridOptions.pageable.pageSize,
                autoBind: false,
                schema: {
                    model: {
                        id: "",
                        fields: {
                            Description: { editable: false, nullable: false },
                            Date: { editable: false, nullable: false },
                            MatterId: { editable: false, nullable: false },
                            NumberOfHits: { editable: false, nullable: false },
                            MatterName: { editable: false, nullable: false }
                        }
                    }
                }
            });
        }

        $scope.loadLitigationScanSummaryGrid = function () {
            if ($('#dateFrom')[0].value != '' || $('#dateTo')[0].value != '') {
                if ($('#dateFrom')[0].value == '') {
                    showLssMessage("Litigation Scan Summary", 'Select From Date first.');
                    return;
                }
                if ($('#dateTo')[0].value == '') {
                    showLssMessage("Litigation Scan Summary", 'Select To Date first.');
                    return;
                }
            }
            $("#LitigationScanSummaryGrid").show();
            kendo.ui.progress($("#LitigationScanSummaryGrid"), true);
            BindLitigationScanSummaryDataSource();
            $scope.LitigationScanSummaryDataSource.read();
            litigationDataGrid.setDataSource($scope.LitigationScanSummaryDataSource);
            litigationDataGrid.refresh();
        };

        var litigationDataGrid = $("#LitigationScanSummaryGrid").kendoGrid({
            autoBind: false,
            dataSource: $scope.LitigationScanSummaryDataSource,
            sortable: $scope.LitigationScanSummaryGridOptions.sortable,
            pageable: $scope.LitigationScanSummaryGridOptions.pageable,
            resizable: $scope.LitigationScanSummaryGridOptions.resizable,
            columnMenu: $scope.LitigationScanSummaryGridOptions.columnMenu,
            selectable: $scope.LitigationScanSummaryGridOptions.selectable,
            scrollable: $scope.LitigationScanSummaryGridOptions.scrollable,
            groupable: true,
            reorderable: $scope.LitigationScanSummaryGridOptions.reorderable,
            filterable: $scope.LitigationScanSummaryGridOptions.filterable,
            columnMenuInit: $scope.LitigationScanSummaryGridOptions.columnMenuInit,
            dataBound: function (e) {

                commonLssService.CheckGrid('LSS LitigationScan Summary Grid Export', 'LitigationScanSummaryGrid');

            },
            columns: [
                { field: "Description", title: "Endpoint Name", width: "270px" },
                { field: "Date", title: "Date", width: "150px" },
                { field: "MatterId", title: "Matter Id", width: "120px" },
                { field: "MatterName", title: "Matter Name" },
                { field: "NumberOfHits", title: "Number Of Hits",width: "130px" },
            ]
        }).data("kendoGrid");

        $scope.clearFilter = function () {
            $("#LitigationScanSummaryGrid").hide();
            $scope.endpointList = [];
            $('#endpointHeader').prop("checked", false);
            $('#endpointitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });
            $scope.MatterId = '';
            $('#dateFrom').data('kendoDatePicker').value("");
            $('#dateTo').data('kendoDatePicker').value("");
        }
    });
}]);