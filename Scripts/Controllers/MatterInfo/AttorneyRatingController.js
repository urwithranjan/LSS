lssMvcApp.controllerProvider.register("AttorneyRatingCtrl", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Attorney Rating");

    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });
    SetFocus('LeadAttorney', 2000, 1);
    // Get localization display values
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.MatterInfoLabels = commonLssService.getCurrentLabels();

    //Variables
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("MatterId");
    var FirmId = localStorageService.get("_firmId");
    var FirmName = localStorageService.get("FirmName");

    $scope.LeadAttorney = localStorageService.get("LeadAttorney");
    $scope.LeadAttId = localStorageService.get("LeadAttorneyId");

    if ((FirmId == undefined) || (FirmId == null) || (FirmId == '0')) {
        $scope.PageRequired = false;
    } else {
        $scope.PageRequired = true;
    }

    if (!$scope.PageRequired) {
        bootbox.alert({
            message: $scope.Labels.FirmIsRequiredMsg,
            title: ""
        });
    }

    if ($scope.LeadAttId == undefined) $scope.LeadAttId = 0;

    $scope.SearchDirectory = function (catCode, boundLabel) {
        $scope.directoryCategoryCode = catCode;
        $scope.boundLabel = boundLabel;
        $("#directoryWindow").html("");
        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh();

        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });
        $scope.directoryWindow.title($scope.MatterInfoLabels.DirectorySearchScreenTitle);
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {
        var _matterId = 0;
        if (localStorageService.get("isManagedMatter") == "ManagedMatter")
            _matterId = localStorageService.get("MatterId");
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '', FirmName, '', '', '', _matterId);
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        var mappedLabel = $parse($scope.boundLabel);
        if ($scope.boundLabel !== '')
            mappedLabel.assign($scope, employeeObj.employeeName);

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        //localStorageService.add("LeadAttorney", $scope.LeadAttorney);
        //Added to send LeadAttorney value to matter information page
        //$scope.$emit('LeadAttorneyRatting', {
        //    LeadAttorney: $scope.LeadAttorney, LeadAttorneyId: employeeObj.employeeId
        //});
        $scope.LeadAttId = employeeObj.employeeId;
        $scope.GetAttorneyBySubmitted();
        $scope.directoryWindow.close();
    });

    $.ajax({
        url: getAttorneyRatingFactorScaleMinMaxAPI,
        data: {
            iEnvId: EnvId
        },
        async: true,
        success: function (result) {
            $scope.Scale = "(Scale " + result.ScaleMinValue + " = " + result.ScaleMinDescription + " " + result.ScaleMaxValue + " = " + result.ScaleMaxDescription + ")";
            $scope.MinValue = result.ScaleMinValue;
            $scope.MaxValue = result.ScaleMaxValue;
            $scope.Validationmessage = $scope.MatterInfoLabels.MatAttrValMsg + "" + $scope.MinValue + " & " + $scope.MaxValue;
        },
        error: function (result) {

        }
    });

    $scope.GetAttorneyBySubmitted = function () {
        $.ajax({
            url: getAllAttorneyBySubmittedAPI,
            data: {
                iEnvId: EnvId,
                matterId: MatterId,
                AttorneyId: $scope.LeadAttId
            },
            dataType: "json",
            success: function (result) {
                if (result !== null) {
                    $scope.empAttorneys = result;
                }
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                $scope.empActiveTab = $.grep($scope.empAttorneys, function (eaTab) {
                    if (eaTab.DispalyStatus == 'A') {
                        var panelBar = $("#attorneyPanel" + eaTab.AttorneyId).kendoPanelBar().data("kendoPanelBar");
                        $scope.ExpandPanel(panelBar);
                    }
                });
            },
            error: function (result) {
                options.error(result);
            }
        });
    }
    $scope.GetAttorneyBySubmitted();
    $scope.ExpandPanel = function (panelBar) {
        panelBar.select(panelBar.element.children("li")[0]);
        var item = panelBar.select();
        panelBar.expand(item);
        item.addClass("k-state-active");
    }

    var AttorneyRatingValidator = $("#AttRating").kendoValidator({
        rules: {
            RatingRule: function (input) {
                var isValid = true;
                var factorId = input[0].name.split("_")[1];
                var gridAttId = input[0].name.split("_")[2];
                if (factorId) {
                    var gridRate = $("#grid" + gridAttId).data("kendoGrid");
                    var ratingData = gridRate.dataSource._data;
                    var emptyRatingVal = $.grep(ratingData, function (data) {
                        return (data.FactorId == factorId) && (data.AllowNA == "N") && !data.Rating;
                    });
                    if (emptyRatingVal.length > 0)
                        isValid = false;
                }
                return isValid;
            }
        },
        messages: {
            RatingRule: $scope.MatterInfoLabels.MAtAttrRatingRule
        }
    }).data("kendoValidator");

    //Grid DataSource
    $scope.AttorneyRatingGrid = function (key) {
        var optionsARGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Attorney Rating Grid Export', 'grid' + key));
        var AttId = key;
        optionsARGrid.pageable.pageSize = 10;
        optionsARGrid.editable = true;
        optionsARGrid.selectable = false;

        optionsARGrid.dataSource = new kendo.data.DataSource({
            transport: {
                parameterMap: function (options, operation) {
                    if (operation !== "read" && options.models) {
                        return { models: kendo.stringify(options.models) };
                    }
                },
                read: function (options) {
                    $.ajax({
                        url: getAttorneyRatingsAPI,
                        data: {
                            iEnvId: EnvId,
                            matterId: MatterId,
                            AttorneyId: AttId
                        },
                        dataType: "json",
                        success: function (result) {
                            if (result !== null)
                                options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            batch: true,
            pageSize: optionsARGrid.pageable.pageSize,
            schema: {
                parse: function (data) {
                    $scope.SetCompositeRating(data);

                    return data;
                },
                model: {
                    id: "FactorId",
                    fields: {
                        FactorId: { hidden: true },
                        RatingDescription: { editable: false },
                        Rating: { editable: true, type: "number" },
                        UpdateInsert: { hidden: true, nullable: true },
                        AllowNA: { hidden: true, nullable: true },
                        AttorneyId: { hidden: true, nullable: true }
                    }
                }
            }
        });


        optionsARGrid.columns = [
            { field: "FactorId", hidden: true },
            { field: "RatingDescription", title: "Rating Description" },
            {
                field: "Rating",
                template: '<label  class="form-control" style="font-weight:500 !important;height:25px;padding:6px;font-size:11px"> #if(Rating == null) {#NA#} else {##:Rating##}#  </label> </label>  <input name="rating_#:FactorId#_#:AttorneyId#" ng-model="Rating" ng-hide = "true" type="number" #if (AllowNA==\'Y\') {#placeholder=\"NA\"#}# value="#:Rating#" validationmessage={{Validationmessage}} onfocus="OnFocusRating(event)" step=1 min="{{minVal()}}" decimals="0" style="width: 190px;"/>',
                groupHeaderTemplate: 'Rating: #if(value == null) {#NA#} else {##:value##}#',
                width: 190,
                editor: numberEditor,
                format: "{0:n2}",
                attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
                decimals: 0
            },
            { field: "UpdateInsert", hidden: true },
            { field: "AllowNA", hidden: true }]

        function numberEditor(container, options) {
            if (options.model.AllowNA == "Y") {
                $('<input name="' + options.field + '"/>')
                    .appendTo(container)
                    .kendoNumericTextBox({
                        format: "n0",
                        decimals: 0,
                        placeholder: "NA",
                        min: $scope.MinValue,
                        max: $scope.MaxValue,
                        step: 1
                    });
            } else {
                $('<input name="' + options.field + '"/>')
                    .appendTo(container)
                    .kendoNumericTextBox({
                        format: "n0",
                        decimals: 0,
                        min: $scope.MinValue,
                        max: $scope.MaxValue,
                        step: 1
                    });
            }
        };

        optionsARGrid.autoBind = true;
        return optionsARGrid;
    }
    OnFocusRating = function (event) {
        var cell = $(event.currentTarget).closest("td");
        $scope.AttorneyRatingGrid.editCell(cell);
        cell.bind("change", function (e) {
            var inputVal = parseInt(e.target.value);
            if (inputVal > $scope.MaxValue) {
                bootbox.alert({
                    message: $scope.MatterInfoLabels.MatAttrValMsg + "" + $scope.MinValue + ' and ' + $scope.MaxValue,
                    title: ""
                });
                e.target.value = $scope.MaxValue;
            }
            if (inputVal < $scope.MinValue) {
                bootbox.alert({
                    message: $scope.MatterInfoLabels.MatAttrValMsg + "" + $scope.MinValue + ' and ' + $scope.MaxValue,
                    title: ""
                });
                e.target.value = $scope.MinValue;
            }


        });
    };

    $scope.SetCompositeRating = function (data) {
        $scope.CompositeRating = 0;
        var allIsSet = true;
        var i, j = 0;
        for (i = 0; i < data.length; ++i) {
            if ((!data[i].Rating) && (data[i].AllowNA == "Y")) {
                data[i].Rating = "NA";
            }
            if (allIsSet && (data[i].Rating == 0) && (data[i].AllowNA == "N")) {
                allIsSet = false;
            }
            if (allIsSet && (data[i].Rating != "NA")) {
                $scope.CompositeRating += data[i].Rating;
                j++;
            }
        }
        $scope.CompositeRating = allIsSet ?
            ($scope.CompositeRating / j).toFixed(2) :
            null;
    }


    $scope.SaveAttorneyRating = function () {
        localStorageService.add('saveflag', 'Y');

        if (AttorneyRatingValidator.validate()) {
            var panelLoad = false;
            var closedMatterInd;
            var DispositionFlagIndicator = localStorageService.get("DispositionFlag");
            var gridAData;
            $scope.AttorneyRating = [];
            $.grep($scope.empAttorneys, function (empAttData) {
                gridAData = $("#grid" + empAttData.AttorneyId).data("kendoGrid");
                var gridData = gridAData.dataSource._data;
                $scope.SetCompositeRating(gridData);
                if (DispositionFlagIndicator === "Y") {
                    localStorageService.remove("DispositionFlag");
                } else {
                    DispositionFlagIndicator = "N";
                }
                var hasDirtyRow = $.grep(gridAData.dataSource._data, function (e) { return e.dirty == true; });
                closedMatterInd = $.ajax({
                    url: GetMatterStatusIdAPI,
                    data: {
                        matterId: MatterId
                    },
                    dataType: "json", autoBind: false,
                    async: false,
                }).responseText.replace(/['"]+/g, '');
                if (hasDirtyRow.length != 0) {
                    for (var i = 0; i < hasDirtyRow.length; ++i) {
                        $scope.AttorneyRating.push({
                            MatterId: MatterId,
                            FactorId: hasDirtyRow[i].FactorId,
                            Rating: hasDirtyRow[i].Rating,
                            AllowNA: hasDirtyRow[i].AllowNA,
                            UpdateInsert: hasDirtyRow[i].UpdateInsert,
                            AttorneyId: hasDirtyRow[i].AttorneyId,
                            CloseMatterInd: closedMatterInd,
                            MatterDispose: DispositionFlagIndicator
                        });
                    }


                }
            });
            if ($scope.AttorneyRating.length > 0) {
                $.ajax({
                    url: UpdateAttorneyRatingAPI,
                    data: {
                        MatterId: MatterId,
                        closeMatterInd: closedMatterInd,
                        MatterDispose: DispositionFlagIndicator,
                        AttorneyRating: JSON.stringify($scope.AttorneyRating)
                    },
                    async: false,
                    success: function (result) {
                        panelLoad = true;
                        gridAData.dataSource.read();
                    },
                    error: function (result) {
                        debugger
                    }
                });
            }
            if (panelLoad) {
                $scope.LeadAttId = 0;
                $scope.GetAttorneyBySubmitted();
            }
        }

    }

    $scope.Print = function () {
        var printContents = $("#AttRating").html();
        var printWindow = window.open('', '', 'height=1000,width=800');
        printWindow.document.write('<html><head><title>Print Contents</title>');
        printWindow.document.write('</head><body><div style=\"\overflow:scroll;\">');
        printWindow.document.write(printContents);
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.print();
    }

    $scope.AddNotes = function () {
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/Notes.html?POPUP=true";
        var params = { "popupIndicator": "POPUP" };
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#addNotesDialog"), $scope.addNotesDialog, $scope.Labels.lblCommonAdd, _url, $(window).width() - 430 + "px", $(window).height() - 120 + "px", null, null);
        $("#addNotesDialog").data("kendoWindow").bind("close", function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#addNotesDialog").data("kendoWindow").close();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        });
    }

    $scope.ViewAttRatingReport = function () {
        var _url = returnAppUrl(true) + "/Views/Matter/MatterInformation/ViewAttorneyRate.htm?POPUP=true";
        var params = { "popupIndicator": "POPUP" };
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#viewReportlog"), $scope.viewReportlog, $scope.Labels.ViewAttorneyRateTitle, _url, $(window).width() - 400 + "px", $(window).height() - 200 + "px", null, null);
    }

    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }

}]);