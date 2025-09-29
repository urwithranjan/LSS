lssMvcApp.controllerProvider.register("AppealRuleCtrl", ['$scope', 'commonLssService', '$http', '$state', '$timeout', function ($scope, commonLssService, $http, $state, $timeout) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        $scope.Labels = commonLssService.getCurrentLabels();
        var Env = localStorageService.get("userProfileData").EnvId;
        var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
        var message = "";
        var gridlength;
        var griddata;
        var flag = false;
        var divflag = false;
        var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
        $scope.AllowEditDefaultAppealValues = systemParentCoOptions[0].APPEAL_RULES_IND;
        commonLssService.setTitle("Appeal Rules Management");
        var preventAction = false;

        $scope.AppealRuleHomeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Appeal Rule Data', 'AppealRuleHomeGrid'));
        $scope.LoadAppealGrid = new kendo.data.DataSource({
            transport: {
                parameterMap: function (options, operation) {
                    if (operation !== "read" && options.models) {
                        return {
                            models: kendo.stringify(options.models)
                        };
                    }
                },

                read: function (options) {
                    $.ajax({
                        url: getDivisionAppealRulesData,
                        dataType: "json",
                        data: {
                            envId: Env
                        },

                        async: false,
                        cache: false,
                        success: function (result) {

                            options.success(result);
                            $(".k-grid-add").bind('click', function () {
                                flag = true;
                                divflag = true;
                            })

                        },
                        error: function (result) {

                        }
                    });
                },

                update: function (options) {
                    if (validateAppealRule(options.data.rule_value)) {
                        preventAction = false;
                        $.ajax({
                            url: insertUpdateDivisionAppealRuleData,
                            dataType: "json",
                            data: {
                                envId: Env,
                                empId: EmployeeId,
                                appeal_rule_id: options.data.appeal_rule_id,
                                DIVISION_ID: $("#Divisionddl").data("kendoDropDownList").value(),
                                APPEAL_RULE_CODE: $("#appealddl").data("kendoDropDownList").value(),
                                RULE_VALUE: options.data.rule_value,
                                ACTIVE_IND: $("#Activeddl").data("kendoDropDownList").value(),
                                DEFAULT_RULE_VALUE: options.data.DEFAULT_RULE_VALUE
                            },

                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#AppealRuleHomeGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                    bootbox.alert({
                                        message: $scope.Labels.AdminAppealRuleDuplicateData,
                                        title: "Error"
                                    });
                                }
                            }
                        });
                    }
                    else {
                        bootbox.alert({
                            message: message,
                            title: "Alert"
                        })
                    }
                },
                create: function (options) {
                    preventAction = false;
                    if (validateAppealRule(options.data.rule_value)) {
                        if (options.data.DEFAULT_RULE_VALUE === "") options.data.DEFAULT_RULE_VALUE = options.data.rule_value;
                        $.ajax({
                            url: insertUpdateDivisionAppealRuleData,
                            dataType: "json",
                            data: {
                                envId: Env,
                                empId: EmployeeId,
                                appeal_rule_id: 0,
                                DIVISION_ID: $("#Divisionddl").data("kendoDropDownList").value(),
                                APPEAL_RULE_CODE: $("#appealddl").data("kendoDropDownList").value(),
                                RULE_VALUE: options.data.rule_value,
                                ACTIVE_IND: $("#Activeddl").data("kendoDropDownList").value(),
                                DEFAULT_RULE_VALUE: options.data.DEFAULT_RULE_VALUE
                            },

                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#AppealRuleHomeGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                    bootbox.alert({
                                        message: $scope.Labels.AdminAppealRuleDuplicateData,
                                        title: "Error"
                                    });
                                }
                            }
                        });
                    }
                    else {
                        bootbox.alert({
                            message: message,
                            title: "Alert"
                        })
                    }
                }
            },

            schema: {
                model: {
                    id: "appeal_rule_id",
                    fields: {
                        appeal_rule_id: {
                            type: "number"
                        },
                        DivisionSearch: {
                            defaultValue: {
                                DivisionID: 0, Division: "All"
                            }
                        },
                        AppealCode: {
                            defaultValue: {
                                appeal_rule_code: 0, APPEAL_RULE_TYPE: "All"
                            }
                        },
                        rule_value: { type: "string" },
                        DEFAULT_RULE_VALUE: { type: "string" },
                        active_ind: {
                            defaultValue: {
                                text: "Y", value: "Y"
                            }
                        },


                    }
                }
            },
            pageSize: $scope.AppealRuleHomeGridOptions.pageable.pageSize,
            requestStart: function (e) {
                if (preventAction) {
                    e.preventDefault();
                }
            }

        });

        $scope.AppealRuleHomeGridOptions.dataSource = $scope.LoadAppealGrid;
        $scope.AppealRuleHomeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];

        $scope.AppealRuleHomeGridOptions.autobind = true;
        $scope.AppealRuleHomeGridOptions.editable = {
            mode: "inline",
            confirmation: false
        };
        $scope.AppealRuleHomeGridOptions.columns = [
            {
                field: "appeal_rule_id", title: $scope.Labels.AdminAppealRuleHeaderId, hidden: true, menu: false
            },
            {
                field: "DivisionSearch.Division", title: $scope.Labels.AdminAppealRuleHeaderDivision, editor: divisionDropDownEditor, template: "#=DivisionSearch.Division#"
            },
            {
                field: "AppealCode.APPEAL_RULE_TYPE", title: $scope.Labels.AdminAppealRuleHeaderAppealRuleType, editor: appealDropDownEditor, template: "#=AppealCode.APPEAL_RULE_TYPE#"
            },
            {
                field: "DivisionID", title: $scope.Labels.AdminAppealRuleHeaderDivisionID, template: "#=DivisionSearch.DivisionID#", hidden: true, menu: false
            },
            {
                field: "appeal_rule_code", title: $scope.Labels.AdminAppealRuleHeaderAppealRuleCode, template: "#=AppealCode.appeal_rule_code#", hidden: true, menu: false
            },
            {
                field: "rule_value", title: $scope.Labels.AdminAppealRuleHeaderRulevalue,
                attributes: { "class": "textalignright" }
            },
            {
                field: "DEFAULT_RULE_VALUE", title: "Default Rule Value", attributes: { "class": "textalignright" }, editor: txtEntityEditor
            },
            {
                field: "active_ind", title: $scope.Labels.AdminAppealRuleHeaderActive, editor: ActiveDropDownEditor
            },
            {
                field: "last_updated_dtm", title: $scope.Labels.AdminAppealRuleHeadercomments, hidden: true, menu: false
            },
            {
                field: "last_updated_by", title: $scope.Labels.AdminAppealRuleHeadercomments, hidden: true, menu: false
            },
            { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: " ", menu: false }

        ];

        function txtEntityEditor(container, options) {
            if ($scope.AllowEditDefaultAppealValues == 'Y')
                $('<input id="txtEntityEditor" class="k-textbox textalignright" name="' + options.field + '"/>').appendTo(container);
            else
                $('<input id="txtEntityEditor" disabled class="k-state-disabled" name="' + options.field + '"/>').appendTo(container);
        }

        $scope.AppealRuleHomeGridOptions.dataBound = Appealdata;
        function Appealdata(kendoEvent) {
            gridlength = kendoEvent.sender.dataSource._data.length;
            griddata = kendoEvent.sender.dataSource._data;
            commonLssService.CheckGrid('Appeal Rule Data', 'AppealRuleHomeGrid');
        }

        function validateAppealRule(data) {
            var value = true
            var isnum = /^\d+$/.test(data);

            message = $scope.Labels.AdminAppealRuleHeaderFormError + '<br />' + '<br />';
            if (data !== "" && !isnum) {
                message = message + "" + "\u2022" + $scope.Labels.AdminAppealRuleValueNumeric + '<br />' + '<br />';
                value = false;
            }
            if (data == "") {
                message = message + "" + "\u2022" + $scope.Labels.AdminAppealRuleValueRequired + '<br />' + '<br />';
                value = false;
            }
            return value;
        }

        $scope.AppealRuleHomeGridOptions.add = function (e) {
            $scope.deval = e.model.AppealCode.APPEAL_RULE_TYPE;
        }

        $scope.Ind = [{ text: "Y", value: "Y" }, { text: "N", value: "N" },]

        function ActiveDropDownEditor(container, options) {
            $('<input id="Activeddl" required name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    dataSource: $scope.Ind,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#Activeddl').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === $scope.activeInd;
                            });
                            if ($('#Activeddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#Activeddl').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
        }

        var DivisionSearch = [{ DivisionID: 0, Division: "ALL" }]
        var AppealCode = [];
        $scope.getdivisionData = function () {
            $http({
                method: 'GET',
                url: getDivisionddlData,
                params: { envId: Env }
            }).success(function (data) {
                $scope.AppealRuleScreens = angular.toJson(data.Table);
                $scope.AppealRuleScreens = JSON.parse($scope.AppealRuleScreens);
                angular.forEach($scope.AppealRuleScreens, function (Pagevalue, Pagekey) {
                    DivisionSearch.push({
                        DivisionID: Pagevalue.COMPANY_ID,
                        Division: Pagevalue.COMPANY_NAME
                    });
                });

                $scope.AppealRuledataScreens = angular.toJson(data.Table1);
                $scope.AppealRuledataScreens = JSON.parse($scope.AppealRuledataScreens);
                angular.forEach($scope.AppealRuledataScreens, function (Pagevalue, Pagekey) {
                    AppealCode.push({
                        appeal_rule_code: Pagevalue.APPEAL_RULE_CD,
                        APPEAL_RULE_TYPE: Pagevalue.APPEAL_RULE_DESC
                    });

                });
            }).error(function (data) {

            });


        }

        $scope.getdivisionData();

        function divisionDropDownEditor(container, options) {
            $('<input id="Divisionddl" required name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "Division",
                    dataValueField: "DivisionID",
                    dataSource: DivisionSearch,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#Divisionddl').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.DivisionID === $scope.deval;
                            });
                            if ($('#Divisionddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#Divisionddl').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
        }

        $scope.AppealRuleHomeGridOptions.cancel = function (e) {
            preventAction = false;
        }

        function appealDropDownEditor(container, options) {
            $('<input id="appealddl" required name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "APPEAL_RULE_TYPE",
                    dataValueField: "appeal_rule_code",
                    dataSource: AppealCode,
                    dataBound: function (e) {
                        if (flag) {
                            $('#appealddl').data('kendoDropDownList').select(0);
                            flag = false;
                        }
                        else {
                            setTimeout(function () {
                                $('#appealddl').data('kendoDropDownList').select(function (dataItem) {
                                    return dataItem.appeal_rule_code === $scope.devalAppeal;
                                });
                                if ($('#appealddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                    $('#appealddl').data('kendoDropDownList').select(0);
                                }
                            });
                        }
                    }
                });
        }

        $scope.AppealRuleHomeGridOptions.edit = function (e) {
            $scope.deval = e.model.DivisionSearch.DivisionID;
            $scope.devalAppeal = e.model.AppealCode.appeal_rule_code;
            $scope.activeInd = e.model.active_ind;
            preventAction = true;
        }

        function deleteItem(e) {
            if (e) e.preventDefault();
            var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
            bootbox.dialog({
                message: $scope.Labels.AdminAppealRuleHeaderDeleteConfirmation + "(" + dataItem.AppealCode.appeal_rule_code + ") for Division " + dataItem.DivisionSearch.Division,
                title: "Alert",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            var appealRuleId = dataItem.appeal_rule_id;
                            $.ajax({
                                url: DeleteDivisionAppealRuleRow,
                                data: {
                                    envId: Env,
                                    recordKey: appealRuleId
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    var grid = $("#AppealRuleHomeGrid").data("kendoGrid")
                                    grid.dataSource.read();
                                },
                                error: function (result) {

                                }
                            });
                        }
                    },
                    No: {
                        label: "No",
                        callback: function () {

                        }
                    }
                }
            });
        }
    });
}]);
