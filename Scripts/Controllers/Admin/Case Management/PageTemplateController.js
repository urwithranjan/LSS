lssMvcApp.controllerProvider.register("PageTemplateCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', '$timeout', function ($scope, commonLssService, $http, $stateParams, $state, $timeout) {
    updateTokens();

        $scope.Labels = commonLssService.getCurrentLabels();

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;
    var flag = false;
    var divflag = false;

    $scope.PagetemplateGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page template Export', 'PagetemplateGrid'));

    $scope.PageTemplateSourceSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {

                $.ajax({
                    url: getPagetemplateAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env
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

            create: function (options) {
                preventAction = false;
                $.ajax({
                    url: insertPageFamilyTemplateDataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        templateName:options.data.NAME,
                        templateDesc:options.data.DESCRIPTION,
                        localeId: $("#Locale").data("kendoDropDownList").value(),
                        pageFamilyID: $("#PAGEFAMILY").data("kendoDropDownList").value()
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if(result == 1)
                        {
                            bootbox.alert({
                                message: 
                                    $scope.Labels.MsgAlrExists,
                                title: $scope.Labels.MsgError
                            });
                        }
                        else if (result == 2) {
                            bootbox.alert({
                                message:
                                    $scope.Labels.MsgSameTemp,
                                title: $scope.Labels.MsgError
                            });
                        }
                        else {
                            var grid = $("#PagetemplateGrid").data("kendoGrid")
                            grid.dataSource.read();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    },
                    error: function (result) {
                       
                    }
                });

            },
            update: function (options) {
                preventAction = false;
                $.ajax({
                    url: updatePageFamilyTemplateDataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        templateId:options.data.ID,
                        templateName:options.data.NAME,
                        templateDesc:options.data.DESCRIPTION,
                        localeId:$("#Locale").data("kendoDropDownList").value(),
                        pageFamilyID: $("#PAGEFAMILY").data("kendoDropDownList").value()
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                      
                        if (result == 1) {
                            bootbox.alert({
                                message:
                                    $scope.Labels.MsgAlrExists,
                                title: $scope.Labels.MsgError
                            });
                        }
                        else if (result == 2) {
                            bootbox.alert({
                                message:
                                    $scope.Labels.MsgSameTemp,
                                title: $scope.Labels.MsgError
                            });
                        }
                        else {
                            var grid = $("#PagetemplateGrid").data("kendoGrid")
                            grid.dataSource.read();
                        }
                    },
                    error: function (result) {
                       
                    }
                });

            },


        },

        schema: {
            model: {
                id: "ID",
                fields: {
                    ID: {
                        type: "number"
                    },
                    Locale: {
                       
                    },

                    NAME: {
                        validation: {
                            required: {
                                message: $scope.Labels.MsgBlank
                            }
                        }
                    },
                    DESCRIPTION: { validation: { maxlength: ValidateField } },
                   
                    PAGEFAMILY: {
                       
                    },
                }
            }
        },
        pageSize: $scope.PagetemplateGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        },
    });

    $scope.PagetemplateGridOptions.dataSource = $scope.PageTemplateSourceSource;
    $scope.PagetemplateGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.PagetemplateGridOptions.dataBound = datalength;
    $scope.PagetemplateGridOptions.autobind = true;
    $scope.PagetemplateGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
   
    $scope.PagetemplateGridOptions.columns = [
          { field: "", title: "", template: " <a href='' class='link' id='templateID'  ng-click='goTo(\"#=ID#\",\"#=Locale.LOCALE_ID#\")' >Template Rules</a> ", editor: "", width: "10%" },
            { field: "", title: "", template: " <a href='' class='link' id='controlID' ng-click='goTocontrol(\"#=ID#\",\"#=Locale.LOCALE_ID#\",\"#=Locale.CULTURE_NAME#\",\"#=PAGEFAMILY.PageFamilyID#\")' >Control Permissions</a> ", editor: "", width: "14%" },
                { field: "ID", title: "ID", hidden: true, menu: false },
                { field: "NAME", title: $scope.Labels.Name, template: "#=NAME#", width: "18%" },
                { field: "DESCRIPTION", title: $scope.Labels.Description, template: "#=DESCRIPTION#" },
                { field: "Locale.LOCALE_ID", title: "Locale Id", template: "#=Locale.LOCALE_ID#", hidden: true, menu: false },
                {
                    field: "Locale.CULTURE_NAME", title: $scope.Labels.CultureName, template: "#=Locale.CULTURE_NAME#", editor: LocaleDropDownEditor, width: "12%"
                },
                { field: "PAGEFAMILY.PageFamilyID", title: "Family Id", template: "#=PAGEFAMILY.PageFamilyID#", hidden: true, menu: false },
                {
                    field: "PAGEFAMILY.PageFamilyName", title: $scope.Labels.PageFamily, template: "#=PAGEFAMILY.PageFamilyName#", editor: PageFamilyDropDownEditor, width: "16%"
                },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "8%" }
    ];

    $scope.PagetemplateGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.PagetemplateGridOptions.cancel = function () {
        preventAction = false;
    };

    function ValidateField(input) {
        if (input.is("[data-bind='value:DESCRIPTION']") && ((input.val().trim()) == "")) {
            input.attr("data-maxlength-msg", $scope.Labels.MsgBlankTemp);
            return false;
        }
        return true;
    }


    $scope.PagetemplateGridOptions.edit = function (e) {
       
        preventAction = true;
        if (e.model.isNew() == true) {
           
            e.container.find(" a[id='templateID']").attr('style', 'display:none');
            $(e.container).find('a[id="controlID"]').attr('style', 'display:none');
        }
        else
        {
            $scope.deval = e.model.Locale.LOCALE_ID;
            $scope.devalpage = e.model.PAGEFAMILY.PageFamilyID;
        }

    }

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Page template Export', 'PagetemplateGrid');

    }

    var Locale = [];
    $scope.getLocaleData = function () {

        $http({
            method: 'GET',

            url: getLocaleDataAPI,
            params: {
                iEnvId: Env,
            }

        }).success(function (data) {

            angular.forEach(data, function (Pagevalue, Pagekey) {
                Locale.push({
                    LOCALE_ID: Pagevalue.LOCALE_ID,
                    CULTURE_NAME: Pagevalue.CULTURE_NAME
                });

            });



        }).error(function (data) {

        });


    }

    $scope.getLocaleData();


    function LocaleDropDownEditor(container, options) {

        $('<input id="Locale" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({

                                dataTextField: "CULTURE_NAME",
                                dataValueField: "LOCALE_ID",
                                autoBind: true,
                                dataSource: Locale,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#Locale').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.LOCALE_ID === $scope.deval;
                                        });
                                    });

                                    if (divflag) {
                                        $('#Locale').data('kendoDropDownList').select(0);
                                        divflag = false;
                                    }
                                }
                            });
    }

    function PageFamilyDropDownEditor(container, options) {
        $('<input id="PAGEFAMILY" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "PageFamilyName",
                                dataValueField: "PageFamilyID",

                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getPageFamilyTemplateDataAPI,
                                            data: {

                                                iEnvId: Env,

                                            }
                                        }
                                    },
                                    requestEnd: function (e) {

                                    }

                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#PAGEFAMILY').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.PageFamilyID === $scope.devalpage;
                                        });
                                    });

                                    if (flag) {
                                        $('#PAGEFAMILY').data('kendoDropDownList').select(0);
                                        flag = false;
                                    }
                                }
                            });
    }


    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: "Are you sure you want to delete(" + dataItem.NAME + ") Page Template?",
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var ID = dataItem.ID;
                        $.ajax({
                            url: deletePageFamilyTemplateDataAPI,
                            data: {
                                iEnvId: Env,
                                templateId: ID

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#PagetemplateGrid").data("kendoGrid")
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

    $scope.goTo = function (templateId,localeId) {

        var objPhaseTask =
            {
                templateID: templateId,
                localeId: localeId
               
            }

        commonLssService.PanelId = 'PageTemplateRules';
        commonLssService.setLetterFormatState({ obj: objPhaseTask });
        commonLssService.SysName = "Page Template Rules";

    }


    $scope.goTocontrol = function (templateId, localeId,localeName,PageId) {

        var objPhaseTask =
            {
                templateID: templateId,
                localeId: localeId,
                localeName: localeName,
                PageId: PageId

            }

        commonLssService.PanelId = 'PageTemplateControlPermissionRules';
        commonLssService.setLetterFormatState({ obj: objPhaseTask });
        commonLssService.SysName = "Page Template Control Permissions";

    }

}]);