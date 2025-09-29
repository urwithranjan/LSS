lssMvcApp.controllerProvider.register("TKRateApprovalCtrl", ['$scope', 'commonLssService', '$http', '$state', '$filter', function ($scope, commonLssService, $http, $state, $filter) {
    updateTokens();
    $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle("Timekeeper Rate Appproval Rules");
    var Env = localStorageService.get("userProfileData").EnvId;
    var preventAction = false;
    $scope.tkApprovalGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Timekeeper Approval Export', 'tkApprovalGrid'));
    $scope.tkApprovalSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getTKApprovalDataAPI,
                    dataType: "json",
                    data: {
                        envId: Env
                    },
                    async: true,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        console.log(result)
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                insertUpdDelEmailType('I', options, 0);
            },
            update: function (options) {
                preventAction = false;
                insertUpdDelEmailType('U', options, options.data.RULE_ID);
            }
        },
        schema: {
            model: {
                id: "RULE_ID",
                fields: {
                    MIN_RATE: { type: "number", validation: { minvalid: ValidateMin, required: true, required: { message: $scope.Labels.TKRA_MinRateMsg } } },
                    MAX_RATE: { type: "number", validation: { maxvalid: ValidateMax, required: true, required: { message: $scope.Labels.TKRA_MaxRateMsg } } },
                    MATTER_ID: { type: "string", validation: { maxlength: ValidateField } }
                }
            }
        },

        pageSize: $scope.tkApprovalGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.tkApprovalGridOptions.dataSource = $scope.tkApprovalSource;
    $scope.tkApprovalGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.tkApprovalGridOptions.dataBound = datalength;
    $scope.tkApprovalGridOptions.autoBind = true;
    $scope.tkApprovalGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.tkApprovalGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.tkApprovalGridOptions.cancel = function () {
        preventAction = false;
    };

    $scope.tkApprovalGridOptions.columns = [
               { field: "RULE_ID", title: "RULE_ID", hidden: true, menu: false },
               { field: "COMPANY_ID", title: "COMPANY_ID", hidden: true, menu: false },
               { field: "COMPANY_NAME", title: $scope.Labels.TKRA_LawFirm, editor: LawFirmTypeDropDownEditor },
               { field: "LINE_OF_BUSINESS_CD", title: $scope.Labels.TKRA_LOBCode, editor: lobDescEditor },
               { field: "LINE_OF_BUSINESS_DESC", title: "LINE_OF_BUSINESS_DESC", hidden: true, menu: false },
               { field: "MATTER_ID",attributes: { "class": "textalignright" } , title: $scope.Labels.TKRA_MatterId },
               { field: "TIMEKEEPER_CATEGORY_CD", title: $scope.Labels.TKRA_TKCatCd, editor: tkCatEditor },
               { field: "TIMEKEEPER_CATEGORY_DESC", title: "TIMEKEEPER_CATEGORY_DESC", hidden: true, menu: false },
               { field: "MIN_RATE", title: $scope.Labels.TKRA_MinRate, format: "{0:n2}",attributes: { "class": "textalignright" }},
               { field: "MAX_RATE", title: $scope.Labels.TKRA_MaxRate, format: "{0:n2}", attributes: { "class": "textalignright" } },
               { field: "DIVISION_ID", title: "DIVISION_ID", hidden: true, menu: false },
               { field: "DIVISION_NAME", title: $scope.Labels.TKRA_Division, editor: DivisionDropDownEditor },
               { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" }
    ];

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Timekeeper Approval Export', 'tkApprovalGrid');
    }


    function DivisionDropDownEditor(container, options) {
        var DivID = options.model.DIVISION_ID;
        $('<input id="DivisionName" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({  
                                dataTextField: "Division",
                                dataValueField: "DivisionID",
                                cache: false,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getCommanDivisionAPI,
                                            data: {
                                                iEnvID: Env
                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            Division: "All", DivisionID: 0
                                        });
                                    }
                                },
                                dataBound: function (e) {
                                    $('#DivisionName').data('kendoDropDownList').value(DivID);
                                    if (this.select() === -1) { //check whether any item is selected
                                        this.select(0);
                                    }
                                }
                            });

    }

    function LawFirmTypeDropDownEditor(container, options) {
        var lfVal = options.model.COMPANY_ID;

        $('<input id="LawFirmTypes" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                dataTextField: "LawFirm",
                                dataValueField: "LawFirmID",
                                cache: false,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: GetActiveLawFirmsAPI,
                                            data: {
                                                iEnvID: Env
                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            LawFirm: "All", LawFirmID: 0
                                        });
                                    }
                                },

                                dataBound: function (e) {
                                    $('#LawFirmTypes').data('kendoDropDownList').value(lfVal);
                                    if (this.select() === -1) { //check whether any item is selected
                                        this.select(0);
                                    }
                                }
                            });
    }

    function ValidateField(input) {
        if (input.is("[data-bind='value:MATTER_ID']") && !isInt(input.val())) {
            input.attr("data-maxlength-msg", $scope.Labels.TKRA_MatIdNumMsg);
            return false;
        }

        if (input.is("[data-bind='value:MATTER_ID']") && (input.val() < 0)) {
            input.attr("data-maxlength-msg", $scope.Labels.TKRA_MatIdLessZeroMsg);
            return false;
        }

        if (input.is("[data-bind='value:MATTER_ID']") && (input.val().length > 8)) {
            input.attr("data-maxlength-msg", $scope.Labels.TKRA_MatIdLenValMsg);
            return false;
        }

        return true;
    }

    function ValidateMin(input) {
        var grid = $("#tkApprovalGrid").data("kendoGrid");
        var row = input.closest("tr");
        var dataItem = grid.dataItem(row);

        if (input.is("[data-bind='value:MIN_RATE']") && (input.val() < 0)) {
            input.attr("data-minvalid-msg", $scope.Labels.TKRA_MinValLessValMsg);
            return false;
        }

        if (input.is("[data-bind='value:MIN_RATE']") && (dataItem.MAX_RATE > 0) && (input.val() >= dataItem.MAX_RATE)) {
            input.attr("data-minvalid-msg", $scope.Labels.TKRA_MinValMaxLenMsg);
            return false;
        }

        if (input.is("[data-bind='value:MIN_RATE']") && (Math.floor(input.val()).toString().length > 9)) {
            input.attr("data-minvalid-msg", $scope.Labels.TKRA_MinValGrtvalMsg);
            return false;
        }

        return true;
    }

    function ValidateMax(input) {
        var grid = $("#tkApprovalGrid").data("kendoGrid");
        var row = input.closest("tr");
        var dataItem = grid.dataItem(row);

        if (input.is("[data-bind='value:MAX_RATE']") && (input.val() < 0)) {
            input.attr("data-maxvalid-msg", $scope.Labels.TKRA_MaxValMinLenMsg);
            return false;
        }

        if (input.is("[data-bind='value:MAX_RATE']") && (input.val() <= dataItem.MIN_RATE)) {
            input.attr("data-maxvalid-msg", $scope.Labels.TKRA_MaxValMinLenvalMsg);
            return false;
        }

        if (input.is("[data-bind='value:MAX_RATE']") && (Math.floor(input.val()).toString().length > 9)) {
            input.attr("data-maxvalid-msg", $scope.Labels.TKRA_MaxValGrtvalMsg);
            return false;
        }

        return true;
    }

    //function isNumeric(aValue) {
    //    if (isNaN(aValue * 1))
    //        return false;
    //    return true;
    //}

    function isInt(aValue) {
        if (!Number.isInteger(Number(aValue)))
            return false;
        return true;
    }

    function lobDescEditor(container, options) {
        var previousLobCd = (options.model.LINE_OF_BUSINESS_CD == "All" && options.model.LINE_OF_BUSINESS_DESC == "All") ? '' : options.model.LINE_OF_BUSINESS_CD;

        $('<input id="LobDescCombo" name="' + options.field + '"/>')
                       .appendTo(container)
                           .kendoDropDownList({
                               dataTextField: "LINE_OF_BUSINESS_CD_DESC",
                               dataValueField: "LobCd",
                               cache: false,
                               dataSource: {
                                   transport: {
                                       read: {
                                           url: getLobCdsAPI
                                       }
                                   },
                                   requestEnd: function (e) {
                                       e.response.unshift({
                                           LINE_OF_BUSINESS_CD_DESC: "All", LobCd: ''
                                       });
                                   }
                               },
                               dataBound: function (e) {
                                   $('#LobDescCombo').data('kendoDropDownList').value(previousLobCd);
                                   if (this.select() === -1) { //check whether any item is selected
                                       this.select(0);
                                   }
                               }
                           });
    }

    function tkCatEditor(container, options) {
        var previousTkCatCd = (options.model.TIMEKEEPER_CATEGORY_CD == "All" && options.model.TIMEKEEPER_CATEGORY_DESC == "All") ? '' : options.model.TIMEKEEPER_CATEGORY_CD;

        $('<input id="TKCatCombo" name="' + options.field + '"/>')
                       .appendTo(container)
                           .kendoDropDownList({
                               dataTextField: "TIMEKEEPER_CATEGORY_CD_DESC",
                               dataValueField: "TimekeeperCategoryCode",
                               cache: false,
                               dataSource: {
                                   transport: {
                                       read: {
                                           url: lawfirmTKCatCodeAPI,
                                           data: {
                                               iEnvID: Env
                                           }
                                       }
                                   },
                                   requestEnd: function (e) {
                                       e.response.unshift({
                                           TIMEKEEPER_CATEGORY_CD_DESC: "All", TimekeeperCategoryCode: ''
                                       });
                                   }
                               },
                               dataBound: function (e) {
                                   $('#TKCatCombo').data('kendoDropDownList').value(previousTkCatCd);
                                   if (this.select() === -1) { //check whether any item is selected
                                       this.select(0);
                                   }
                               }
                           });
    }

    function insertUpdDelEmailType(opt, options, rule) {
        var res = checkIfDuplicate($("#LawFirmTypes").data("kendoDropDownList").value() || 0, $("#LobDescCombo").data("kendoDropDownList").value() || "All", options.data.MATTER_ID || 0,
            $("#TKCatCombo").data("kendoDropDownList").value() || "All", $("#DivisionName").data("kendoDropDownList").value() || 0, options.data.RULE_ID || 0);
        
        if (!res) {
            $.ajax({
                url: insertUpdDelEmailTypeAPI,
                data: {
                    envId: Env,
                    operation: opt,
                    companyId: $("#LawFirmTypes").data("kendoDropDownList").value() || 0,
                    lobCd: $("#LobDescCombo").data("kendoDropDownList").value() || '',
                    matterId: options.data.MATTER_ID || 0,
                    tkCatCd: $("#TKCatCombo").data("kendoDropDownList").value() || '',
                    minRate: options.data.MIN_RATE,
                    maxRate: options.data.MAX_RATE,
                    lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId,
                    divisionId: $("#DivisionName").data("kendoDropDownList").value() || 0,
                    ruleId: rule
                },

                async: false,
                cache: false,
                success: function (result) {
                    if (result != "true" && result != "false") {
                        console.log(result);
                    }
                    else if (result == "false") {
                        showLssNotification('Legal Solutions Suite', $scope.Labels.TKRA_MatIdNotExists, 'danger');
                    }
                    else if (result == "true") {
                        var grid = $("#tkApprovalGrid").data("kendoGrid");
                        grid.dataSource.read();
                    }
                },
                error: function (result) {

                }
            });
        }
        else {
            showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.TKRA_RuleAlreadyExists, 'danger');
            //var grid = $("#tkApprovalGrid").data("kendoGrid");
            //grid.dataSource.read();
        }
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.TKRA_DeleteMsg,
            title: $scope.Labels.TKRA_LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $.ajax({
                            url: insertUpdDelEmailTypeAPI,
                            data: {
                                envId: Env,
                                operation: 'D',
                                companyId: 0,
                                lobCd: '',
                                matterId: 0,
                                tkCatCd: '',
                                minRate: 0,
                                maxRate: 0,
                                lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId,
                                divisionId: 0,
                                ruleId: dataItem.RULE_ID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                if (result != "true" && result != "false") {
                                    console.log(result);
                                }
                                var grid = $("#tkApprovalGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });
    }

    function checkIfDuplicate(lFirm, lobCd, matId, tkCatCd,Divn, ruleID) {
        var resultData;
        var boolRes = false;

        $.ajax({
            url: getTKApprovalDataAPI,
            dataType: "json",
            data: {
                envId: Env
            },
            async: false,
            cache: false,
            success: function (result) {
                resultData = result;
            },
            error: function (result) {
                console.log(result)
            }
        });
        
        angular.forEach(resultData, function (value, key) {
            if (value.COMPANY_ID == lFirm && value.LINE_OF_BUSINESS_CD.toUpperCase() == lobCd.toUpperCase() && value.MATTER_ID == matId
                && value.TIMEKEEPER_CATEGORY_CD.toUpperCase() == tkCatCd.toUpperCase()&&value.DIVISION_ID==Divn && value.RULE_ID != ruleID) {
                boolRes = true;
            }
        });
        return boolRes;
    }
}]);
