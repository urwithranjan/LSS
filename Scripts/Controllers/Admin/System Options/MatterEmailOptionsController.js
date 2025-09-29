lssMvcApp.controllerProvider.register("MatterEmailOptionsCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Matter Email Options");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    //Start: Variables to be used for sending data in update
    var divIdU = 0;
    var emailTypecdU = '';
    var sendEmailIndU = '';
    var convertToPDFIndU = '';
    var matEmailOptsIdU = 0;
    //End

    //Start: Variables to be used for sending data in Insert
    var divIdC = 0;
    var emailTypecdC = '';
    var sendEmailIndC = '';
    var convertToPDFIndC = '';
    var matEmailOptsIdC = 0;
    //End
    var flag = 0;     

    //Start: JSON data for Send Email Ind and Convert to PDF DDLs
    var dataYN = [{ text: 'Y', value: 'Y' },
                  { text: 'N', value: 'N' }];
    //End

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.matterEmailOptsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Email Options Grid Export', 'matterEmailOptsGrid'));
    var preventAction = false;
    $scope.matterEmailOptsSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                $.ajax({
                    url: getMatterEmailOptionsAPI,
                    dataType: "json",
                    data: {
                        envId: Env
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function (options) {
                 preventAction = false;
                divIdC = $("#DivisionSearch").data("kendoDropDownList").value();
                emailTypecdC = $("#MatterEmailOptionsEmailTypes").data("kendoDropDownList").value();
                sendEmailIndC = $("#sendEmailInd").data("kendoDropDownList").value();
                convertToPDFIndC = $("#convToPDFInd").data("kendoDropDownList").value();

                $.ajax({
                    url: insertMatterEmailOptionsAPI,
                    data: {
                        envId: Env,
                        divId: divIdC,
                        emailTypeCd: emailTypecdC,
                        sendEmailInd: sendEmailIndC,
                        convertToPDFInd: convertToPDFIndC,
                        iEmployeeID: EmployeeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {

                        var grid = $("#matterEmailOptsGrid").data("kendoGrid");
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDataExists,
                                title: "Error"
                            });
                        }
                    }
                });
            },
            update: function (options) {
                 preventAction = false;
                matEmailOptsIdU = options.data.MATTER_EMAIL_OPTIONS_ID;
                divIdU = $("#DivisionSearch").data("kendoDropDownList").value();
                emailTypecdU = $("#MatterEmailOptionsEmailTypes").data("kendoDropDownList").value();
                sendEmailIndU = options.data.SEND_EMAIL_IND;
                convertToPDFIndU = options.data.Convert_to_PDF_Ind;

                $.ajax({
                    url: updateMatterEmailSendOptionsAPI,

                    data: {
                        envId: Env,
                        matEmailOptId: matEmailOptsIdU,
                        divId: divIdU,
                        emailTypeCd: emailTypecdU,
                        sendEmailInd: sendEmailIndU,
                        convertToPDFInd: convertToPDFIndU,
                        iEmployeeID: EmployeeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        var grid = $("#matterEmailOptsGrid").data("kendoGrid");
                        grid.dataSource.read();
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    },
                    error: function (result) {
                        if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDataExists,
                                title: "Error"
                            });
                        }
                    }
                });

            },

        },

        schema: {
            model: {
                id: "MATTER_EMAIL_OPTIONS_ID",
                fields: {
                    MATTER_EMAIL_OPTIONS_ID: { type: "number" },
                    DivisionSearch: {},
                    MatterEmailOptionsEmailTypes: {},
                    SEND_EMAIL_IND: { type: "string", defaultValue: { text: 'Y', value: 'Y' } },
                    Convert_to_PDF_Ind: { type: "string", defaultValue: { text: 'Y', value: 'Y' } }
                }
            }
        },

        pageSize: $scope.matterEmailOptsGridOptions.pageable.pageSize
        ,
        requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
                }
    });

    $scope.matterEmailOptsGridOptions.dataSource = $scope.matterEmailOptsSource;

    $scope.matterEmailOptsGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.matterEmailOptsGridOptions.dataBound = datalength;
    $scope.matterEmailOptsGridOptions.autobind = true;
    $scope.matterEmailOptsGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.matterEmailOptsGridOptions.columns = [
                { field: "MATTER_EMAIL_OPTIONS_ID", title: "MATTER_EMAIL_OPTIONS_ID", hidden: true, menu: false },
                {
                    field: "DivisionSearch.Division", title: $scope.Labels.LabelDivision, editor: divisionDropDownEditor, template: "#=DivisionSearch.Division#",
                    minResizableWidth: 300
                },
                {
                    field: "MatterEmailOptionsEmailTypes.EMAIL_TYPE_COMP_DESC", title: $scope.Labels.LabelEmailType, editor: emailTypeDropDownEditor, template: "#=MatterEmailOptionsEmailTypes.EMAIL_TYPE_COMP_DESC#",
                    minResizableWidth: 300
                },
                { field: "DivisionID", title: "DIVISION ID", template: "#=DivisionSearch.DivisionID#", hidden: true, menu: false },
                { field: "EMAIL_TYPE_CD", title: "EMAIL_TYPE_CD", template: "#=MatterEmailOptionsEmailTypes.EMAIL_TYPE_CD#", hidden: true, menu: false },
                {
                    field: "SEND_EMAIL_IND", title: $scope.Labels.LabelSendEmail, editor: sendEmailIndDropDownEditor,
                    minResizableWidth: 300
                },
                {
                    field: "Convert_to_PDF_Ind", title: $scope.Labels.LabelConvToPDF, editor: convToPDFIndDropDownEditor,
                    minResizableWidth: 300
                },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px" }
    ];

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var msg = "";
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        msg = $scope.Labels.MsgConfirmDelete.replace('[EmailTypeDesc]', dataItem.MatterEmailOptionsEmailTypes.EMAIL_TYPE_COMP_DESC.replace("- ", "(") + ")");
        msg = msg.replace('[DivisionName]', dataItem.DivisionSearch.Division);
        bootbox.dialog({
            message: msg,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var matEmailOptsIdD = dataItem.MATTER_EMAIL_OPTIONS_ID;
                        $.ajax({
                            url: deleteMatterEmailOptionsAPI,
                            data: {
                                envId: Env,
                                matEmailOptId: matEmailOptsIdD

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#matterEmailOptsGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                if (result.responseText.indexOf("REFERENCE constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                    bootbox.alert({
                                        message: $scope.Labels.ErrorMsgRefKeyCons,
                                        title: "Error"
                                    });
                                }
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

    function datalength(kendoEvent) {
        commonLssService.CheckGrid('LSS Matter Email Options Grid Export', 'matterEmailOptsGrid');
        preventAction = false;
    }

    function divisionDropDownEditor(container, options) {
        $('<input id="DivisionSearch" name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "Division",
                    dataValueField: "DivisionID",
                    serverFiltering: true,
                    dataSource: {
                        transport: {
                            read: {
                                url: getLetterFormatDivisionDataAPI,
                                data: {
                                    Envid: Env,
                                    Empid: EmployeeId
                                }
                            }
                        },
                        requestEnd: function (e) {
                            e.response.unshift({
                                Division: "ALL", DivisionID: "0"
                            });
                        }
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#DivisionSearch').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.DivisionID === $scope.divIdVal;
                            });
                            if ($('#DivisionSearch').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#DivisionSearch').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }

    function emailTypeDropDownEditor(container, options) {
        $('<input id="MatterEmailOptionsEmailTypes" name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "EMAIL_TYPE_COMP_DESC",
                    dataValueField: "EMAIL_TYPE_CD",
                    serverFiltering: true,
                    dataSource: {
                        transport: {
                            read: {
                                url: getMatterEmailOptionsEmailTypesDataAPI,
                                data: {
                                    Envid: Env
                                }
                            }
                        },
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#MatterEmailOptionsEmailTypes').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.EMAIL_TYPE_CD === $scope.emailTypeCd;
                            });
                            if ($('#MatterEmailOptionsEmailTypes').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#MatterEmailOptionsEmailTypes').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }

    function sendEmailIndDropDownEditor(container, options) {
        $('<input id="sendEmailInd" name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    serverFiltering: true,
                    dataSource: {
                        data: dataYN
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#sendEmailInd').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === $scope.sendEmailInd;
                            });
                            if ($('#sendEmailInd').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#sendEmailInd').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }

    function convToPDFIndDropDownEditor(container, options) {
        $('<input id="convToPDFInd" name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    serverFiltering: true,
                    dataSource: {
                        data: dataYN
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#convToPDFInd').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === $scope.convertToPDFInd;
                            });
                            if ($('#convToPDFInd').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#convToPDFInd').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }

    $scope.matterEmailOptsGridOptions.cancel = function (e) {
            preventAction = false;
            }


    $scope.matterEmailOptsGridOptions.edit = function (e) {
        preventAction = true;
        $scope.divIdVal = e.model.DivisionSearch.DivisionID;
        $scope.emailTypeCd = e.model.MatterEmailOptionsEmailTypes.EMAIL_TYPE_CD;
        $scope.sendEmailInd = e.model.SEND_EMAIL_IND;
        $scope.convertToPDFInd = e.model.Convert_to_PDF_Ind;
        preventAction = true;
    }
    $scope.matterEmailOptsGridOptions.cancel = function (e) {
        preventAction = false;
    }
    //$scope.matterEmailOptsGridOptions.dataBound = function (e) {
    //    preventAction = false;
    //}
}]);
